
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [sales, setSales] = useState([]);
  const [name, setName] = useState("");
  const [glasses, setGlasses] = useState("");
  const [money, setMoney] = useState(0);
  const [message, setMessage] = useState("");

  const API = "http://localhost:3000/glasses";

  async function loadSales() {
    try {
      const response = await fetch(API);
      const data = await response.json();

      setSales(data.sales);
      setMoney(data.money);
    } catch {
      setMessage("Cannot connect to server.");
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  async function getSale() {
    if (!name.trim()) {
      setMessage("Type a name.");
      return;
    }

    const response = await fetch(`${API}/${encodeURIComponent(name.trim())}`);
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message);
      return;
    }

    setGlasses(String(data.glasses));
    setMessage(`${data.name}: ${data.glasses} glasses, Rs. ${data.money}`);
  }

  async function addSale() {
    if (!name.trim()) {
      setMessage("Type a name.");
      return;
    }

    if (glasses.trim() === "" || !Number.isInteger(Number(glasses)) || Number(glasses) < 0) {
      setMessage("Type a number.");
      return;
    }

    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, glasses: Number(glasses) })
    });

    const data = await response.json();
    setMessage(data.message);

    if (response.ok) {
      setName("");
      setGlasses("");
      loadSales();
    }
  }

  async function changeSale() {
    if (!name.trim()) {
      setMessage("Type a name.");
      return;
    }

    if (glasses.trim() === "" || !Number.isInteger(Number(glasses)) || Number(glasses) < 0) {
      setMessage("Type a number.");
      return;
    }

    const response = await fetch(`${API}/${encodeURIComponent(name.trim())}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ glasses: Number(glasses) })
    });

    const data = await response.json();
    setMessage(data.message);

    if (response.ok) {
      setName("");
      setGlasses("");
      loadSales();
    }
  }

  async function removeSale() {
    if (!name.trim()) {
      setMessage("Type a name.");
      return;
    }

    const response = await fetch(`${API}/${encodeURIComponent(name.trim())}`, {
      method: "DELETE"
    });

    const data = await response.json();
    setMessage(data.message);

    if (response.ok) {
      setName("");
      setGlasses("");
      loadSales();
    }
  }

  return (
    <div className="container">
      <h1>🍹 Juice Stall</h1>
      <p className="subtitle">Manage customer juice sales</p>

      <div className="money">
        <h2>Today's Money</h2>
        <h1>Rs. {money}</h1>
        <p>Price per glass: Rs. 49</p>
      </div>

      <div className="form">
        <input
          placeholder="Customer name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Number of glasses"
          value={glasses}
          onChange={(e) => setGlasses(e.target.value)}
        />

        <div className="buttons">
          <button onClick={getSale}>Get</button>
          <button onClick={addSale}>Add</button>
          <button onClick={changeSale}>Change</button>
          <button onClick={removeSale}>Remove</button>
        </div>

        <p className="message">{message}</p>
      </div>

      <h2>Customer Sales</h2>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Glasses</th>
            <th>Amount</th>
          </tr>
        </thead>

        <tbody>
          {sales.map((sale) => (
            <tr key={sale._id}>
              <td>{sale.name}</td>
              <td>{sale.glasses}</td>
              <td>Rs. {sale.glasses * 49}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
