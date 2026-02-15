import { useState, useEffect } from 'react';
import { fetchMarketNews } from '../services/stockApi';
import './NewsFeed.css';

const NewsFeed = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadNews = async () => {
            const articles = await fetchMarketNews();
            // Filter out non-English or broken links if possible, 
            // but the API usually returns decent results.
            // Map to a cleaner format if needed.
            const formatted = articles.map(article => ({
                id: article.uuid,
                title: article.title,
                publisher: article.publisher,
                link: article.link,
                providerPublishTime: article.providerPublishTime
            })).slice(0, 5); // Take top 5

            setNews(formatted);
            setLoading(false);
        };

        loadNews();
    }, []);

    if (loading) return <div className="glass-panel news-feed loading">Loading Market News...</div>;

    if (news.length === 0) return <div className="glass-panel news-feed empty">No news available at the moment.</div>;

    return (
        <div className="glass-panel news-feed animate-fade-in">
            <h3>Market News</h3>
            <ul className="news-list">
                {news.map(item => (
                    <li key={item.id} className="news-item">
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="news-link">
                            <h4 className="news-title">{item.title}</h4>
                            <div className="news-meta">
                                <span className="news-source">{item.publisher}</span>
                                <span className="news-time">
                                    {new Date(item.providerPublishTime * 1000).toLocaleDateString()}
                                </span>
                            </div>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default NewsFeed;
