import { useEffect, useState } from 'react';
import './App.css';

function App() {
    // Vote counts. React redraws the page whenever these change.
    const [favour, setFavour] = useState(0);
    const [against, setAgainst] = useState(0);

    // Run once when the page loads: get the saved counts from the backend
    useEffect(() => {
        fetch('https://poll-react.onrender.com/api/votes')
            .then(res => res.json())
            .then(data => {
                setFavour(data.favour);
                setAgainst(data.against);
            })
            .catch(err => console.error('Could not load votes:', err));
    }, []);

    // Send a vote ("favour" or "against") and show the new counts
    async function vote(option) {
        try {
            const res = await fetch('https://poll-react.onrender.com/api/vote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ option: option })
            });
            const data = await res.json();
            document.querySelector('.btn.btnFavour').disabled = true;
            document.querySelector('.btn.btnAgainst').disabled = true;
            document.querySelector('.btn.btnFavour').style.backgroundColor = 'lightgray';
            document.querySelector('.btn.btnAgainst').style.backgroundColor = 'lightgray';
            setFavour(data.favour);
            setAgainst(data.against);
        } catch (err) {
            console.error('Error voting:', err);
        }
    }

    // Work out the percentages (0 if nobody has voted yet)
    const total = favour + against;
    const favourPerc = total > 0 ? (favour / total) * 100 : 0;
    const againstPerc = total > 0 ? (against / total) * 100 : 0;

    return (
        <div className="app">
            <section className="hero">
                <span className="tag">&#9679; Live</span>
                <h1>Do you support the DELIMITATION BILL??</h1>
                <p className="total">Total votes: <b>{total}</b></p>
            </section>

            <section className="card">
                <h2>Vote share</h2>
                <div className="chart">
                    <div className="option">
                        <span className="label">In favour</span>
                        {/* height = % of votes; data-percent is the text shown above the bar */}
                        <div
                            className="bar barFavour"
                            style={{ height: favourPerc + '%' }}
                            data-percent={favourPerc.toFixed(1) + '%'}
                        ></div>
                    </div>
                    <div className="option">
                        <span className="label">Against</span>
                        <div
                            className="bar barAgainst"
                            style={{ height: againstPerc + '%' }}
                            data-percent={againstPerc.toFixed(1) + '%'}
                        ></div>
                    </div>
                </div>
            </section>

            <div className="stats">
                <div className="stat statFavour">
                    <p className="stat-name">In favour</p>
                    <p className="stat-num">{favour}</p>
                </div>
                <div className="stat statAgainst">
                    <p className="stat-name">Against</p>
                    <p className="stat-num">{against}</p>
                </div>
            </div>

            <div className="buttons">
                <button className="btn btnFavour" onClick={() => vote('favour')}>Favour</button>
                <button className="btn btnAgainst" onClick={() => vote('against')}>Against</button>
            </div>
        </div>
    );
}

export default App;
